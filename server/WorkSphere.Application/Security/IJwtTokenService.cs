namespace WorkSphere.Application.Security;

public sealed record AccessToken(string Value, DateTime ExpiresAtUtc);

public interface IJwtTokenService
{
    AccessToken Create(Guid userId, Guid organizationId, string email, string fullName, IEnumerable<string> roles);
}
