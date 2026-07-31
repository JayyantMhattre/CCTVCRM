-- =============================================================================
-- Hosted seed — Aarvii single-company tenant (run AFTER EF migrations)
-- =============================================================================
--
-- Matches Deployment:TenantId in appsettings / env:
--   00000000-0000-0000-0000-000000000001
--
-- Safe to re-run (ON CONFLICT DO NOTHING).
-- Does not create admin users — register via /register or your admin flow.
-- =============================================================================

INSERT INTO tenant.tenants (
    id, name, slug, plan, status,
    settings_locale, settings_timezone, settings_password_min_length, settings_require_mfa, settings_session_timeout_minutes,
    subscription_plan, subscription_seat_limit, subscription_storage_limit_gb,
    created_on_utc, updated_on_utc
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Aarvii', 'aarvii', 'Free', 'Active',
    'en-US', 'UTC', 8, false, 60,
    'Free', 50, 10,
    NOW(), NOW()
) ON CONFLICT (id) DO NOTHING;
