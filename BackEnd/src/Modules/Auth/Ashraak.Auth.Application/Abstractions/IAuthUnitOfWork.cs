using Ashraak.SharedKernel.Interfaces;

namespace Ashraak.Auth.Application.Abstractions;

/// <summary>
/// Unit-of-work boundary for the Auth module's <see cref="Infrastructure.Persistence.AuthDbContext"/>.
/// Separate from the shared <see cref="IUnitOfWork"/> registration so other modules
/// cannot overwrite Auth persistence on save.
/// </summary>
public interface IAuthUnitOfWork : IUnitOfWork;
