using System.Security.Claims;
using WorkSphere.Application.Abstractions;

namespace WorkSphere.API.Services;

public sealed class CurrentOrganizationContext(IHttpContextAccessor httpContextAccessor) : ICurrentOrganization
{
    public Guid? OrganizationId => ReadGuid("org");
    public Guid? UserId => ReadGuid(ClaimTypes.NameIdentifier);

    private Guid? ReadGuid(string claimType)
    {
        var value = httpContextAccessor.HttpContext?.User.FindFirstValue(claimType);
        return Guid.TryParse(value, out var id) ? id : null;
    }
}
