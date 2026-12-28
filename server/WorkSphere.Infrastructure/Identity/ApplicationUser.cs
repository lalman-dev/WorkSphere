using Microsoft.AspNetCore.Identity;
using WorkSphere.Domain.Entities;

namespace WorkSphere.Infrastructure.Identity;

public sealed class ApplicationUser : IdentityUser<Guid>
{
    public string FullName { get; set; } = string.Empty;
    public Guid OrganizationId { get; set; }
    public Organization? Organization { get; set; }
}
