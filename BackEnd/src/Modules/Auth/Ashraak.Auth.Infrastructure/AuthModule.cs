using Ashraak.Auth.Application.Abstractions;
using Ashraak.Auth.Application.Commands.RegisterUser;
using Ashraak.Auth.Domain.Repositories;
using Ashraak.Auth.Infrastructure.Persistence;
using Ashraak.Auth.Infrastructure.Persistence.Repositories;
using Ashraak.Auth.Infrastructure.Security;
using Ashraak.Auth.Infrastructure.Services;
using Ashraak.SharedKernel.Contracts.Auth.Interfaces;
using Ashraak.SharedKernel.Domain.Events;
using Ashraak.SharedKernel.Interfaces;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authentication.MicrosoftAccount;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using OpenIddict.Validation.AspNetCore;

namespace Ashraak.Auth.Infrastructure;

/// <summary>
/// DI composition root for the Auth module.
/// Registers the module's DbContext, ASP.NET Core Identity, OpenIddict, repositories,
/// password hasher, MediatR handlers, and FluentValidation validators.
/// </summary>
/// <remarks>
/// Called once from <c>Ashraak.Api.Program</c> during application startup.
/// The method follows the "module registration" pattern: each module exposes a single
/// static extension method that owns all its DI registrations, preventing leakage into
/// the host project.
/// </remarks>
public static class AuthModule
{
    /// <summary>
    /// Registers all Auth module services with the DI container.
    /// </summary>
    /// <param name="services">The service collection to register into.</param>
    /// <param name="configuration">
    /// Application configuration used to read <c>ConnectionStrings:DefaultConnection</c>.
    /// </param>
    /// <returns>The same <paramref name="services"/> for chaining.</returns>
    /// <exception cref="InvalidOperationException">Thrown when no database connection string is found.</exception>
    public static IServiceCollection AddAuthModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is required.");

        services.AddDbContext<AuthDbContext>((sp, options) =>
        {
            options.UseNpgsql(connectionString, npgsql =>
            {
                npgsql.MigrationsHistoryTable("__ef_migrations_history", "auth");
                npgsql.EnableRetryOnFailure(3);
            });

            // Attach all registered EF Core interceptors (including Audit interceptor) without
            // introducing a hard compile-time dependency on the Audit module.
            options.AddInterceptors(sp.GetServices<IInterceptor>());
        });

        services.AddIdentityCore<IdentityUser<Guid>>(options =>
        {
            options.Password.RequiredLength = 8;
            options.Password.RequireDigit = true;
            options.Password.RequireUppercase = true;
            options.User.RequireUniqueEmail = false;
        })
        .AddRoles<IdentityRole<Guid>>()
        .AddEntityFrameworkStores<AuthDbContext>();

        services.AddOpenIddict()
            .AddCore(options => options.UseEntityFrameworkCore().UseDbContext<AuthDbContext>())
            .AddServer(options =>
            {
                options.SetAuthorizationEndpointUris("/connect/authorize")
                       .SetTokenEndpointUris("/connect/token")
                       .SetIntrospectionEndpointUris("/connect/introspect")
                       .SetLogoutEndpointUris("/connect/logout");

                options.AllowAuthorizationCodeFlow()
                       .AllowPasswordFlow()
                       .AllowClientCredentialsFlow()
                       .AllowRefreshTokenFlow();

                options.AcceptAnonymousClients();

                options.AddEphemeralEncryptionKey()
                       .AddEphemeralSigningKey();

                var aspNetCore = options.UseAspNetCore()
                       .EnableTokenEndpointPassthrough()
                       .EnableAuthorizationEndpointPassthrough()
                       .EnableLogoutEndpointPassthrough();

                // Docker/local dev serves HTTP on port 8080 — OpenIddict otherwise rejects token requests.
                if (string.Equals(
                        configuration["ASPNETCORE_ENVIRONMENT"],
                        "Development",
                        StringComparison.OrdinalIgnoreCase))
                {
                    aspNetCore.DisableTransportSecurityRequirement();
                }
            })
            .AddValidation(options =>
            {
                options.UseLocalServer();
                options.UseAspNetCore();
            });

        var authenticationBuilder = services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme;
            })
            .AddCookie("Auth.External", options =>
            {
                options.Cookie.Name = "ashraak.auth.external";
                options.SlidingExpiration = true;
                options.ExpireTimeSpan = TimeSpan.FromMinutes(10);
            });

        // Register Google/Microsoft only when credentials are configured.
        // Empty ClientId fails OAuthOptions.Validate() on every request (including GET /).
        var googleClientId = configuration["Authentication:Google:ClientId"];
        var googleClientSecret = configuration["Authentication:Google:ClientSecret"];
        if (!string.IsNullOrWhiteSpace(googleClientId) && !string.IsNullOrWhiteSpace(googleClientSecret))
        {
            authenticationBuilder.AddGoogle(GoogleDefaults.AuthenticationScheme, options =>
            {
                options.ClientId = googleClientId;
                options.ClientSecret = googleClientSecret;
                options.SignInScheme = "Auth.External";
                options.CallbackPath = "/api/auth/sso/google/callback";
                options.SaveTokens = true;
            });
        }

        var microsoftClientId = configuration["Authentication:Microsoft:ClientId"];
        var microsoftClientSecret = configuration["Authentication:Microsoft:ClientSecret"];
        if (!string.IsNullOrWhiteSpace(microsoftClientId) && !string.IsNullOrWhiteSpace(microsoftClientSecret))
        {
            authenticationBuilder.AddMicrosoftAccount(MicrosoftAccountDefaults.AuthenticationScheme, options =>
            {
                options.ClientId = microsoftClientId;
                options.ClientSecret = microsoftClientSecret;
                options.SignInScheme = "Auth.External";
                options.CallbackPath = "/api/auth/sso/microsoft/callback";
                options.SaveTokens = true;
            });
        }

        services.AddScoped<IAuthUnitOfWork>(sp => sp.GetRequiredService<AuthDbContext>());
        services.AddScoped<IAuthUserRepository, AuthUserRepository>();
        services.AddScoped<IInvitationRepository, InvitationRepository>();
        services.AddScoped<IUserSessionRepository, UserSessionRepository>();
        services.AddScoped<AuthAuthorizationRepository>();
        services.AddScoped<IRoleAssignmentService, RoleAssignmentService>();
        services.AddScoped<IInvitationTokenService, InvitationTokenService>();
        services.AddScoped<ITotpService, TotpService>();
        services.AddScoped<IPasswordHasher, Argon2PasswordHasher>();
        services.AddScoped<IAuthPermissionChecker, AuthPermissionChecker>();
        services.AddScoped<IDomainEventPublisher, DomainEventPublisher>();

        services.AddMediatR(cfg =>
            cfg.RegisterServicesFromAssembly(typeof(RegisterUserCommand).Assembly));

        services.AddValidatorsFromAssembly(typeof(RegisterUserCommand).Assembly);

        return services;
    }
}
