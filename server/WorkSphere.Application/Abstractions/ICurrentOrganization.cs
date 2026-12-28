namespace WorkSphere.Application.Abstractions;

public interface ICurrentOrganization
{
    Guid? OrganizationId { get; }
    Guid? UserId { get; }
}
