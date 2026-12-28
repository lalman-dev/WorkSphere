using System.ComponentModel.DataAnnotations;

namespace WorkSphere.API.Auth;

public sealed record RegisterRequest(
    [property: Required, StringLength(160, MinimumLength = 2)] string OrganizationName,
    [property: Required, StringLength(160, MinimumLength = 2)] string FullName,
    [property: Required, EmailAddress, StringLength(254)] string Email,
    [property: Required, MinLength(10), StringLength(128)] string Password);

public sealed record LoginRequest(
    [property: Required, EmailAddress, StringLength(254)] string Email,
    [property: Required] string Password);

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
