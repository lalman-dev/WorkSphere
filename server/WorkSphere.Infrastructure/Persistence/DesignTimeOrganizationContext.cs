using WorkSphere.Application.Abstractions;

namespace WorkSphere.Infrastructure.Persistence;

internal sealed class DesignTimeOrganizationContext : ICurrentOrganization
{
    public Guid? OrganizationId => null;
    public Guid? UserId => null;
}
