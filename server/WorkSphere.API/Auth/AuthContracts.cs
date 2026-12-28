using System.ComponentModel.DataAnnotations;

namespace WorkSphere.API.Auth;

public sealed record RegisterRequest(
    [param: Required, StringLength(160, MinimumLength = 2)] string OrganizationName,
    [param: Required, StringLength(160, MinimumLength = 2)] string FullName,
    [param: Required, EmailAddress, StringLength(254)] string Email,
    [param: Required, MinLength(10), StringLength(128)] string Password);

public sealed record LoginRequest(
    [param: Required, EmailAddress, StringLength(254)] string Email,
    [param: Required] string Password);

public sealed record UserSummary(
    Guid Id,
    string FullName,
    string Email,
    Guid OrganizationId,
    IReadOnlyList<string> Roles);

public sealed record AuthResponse(
    string AccessToken,
    DateTime ExpiresAtUtc,
    UserSummary User);
