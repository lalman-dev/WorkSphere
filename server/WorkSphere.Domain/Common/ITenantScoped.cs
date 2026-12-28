namespace WorkSphere.Domain.Common;

/// <summary>Marks records that must always belong to exactly one organization.</summary>
public interface ITenantScoped
{
    Guid OrganizationId { get; }
}
