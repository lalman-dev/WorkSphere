using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;
using WorkSphere.Infrastructure.Identity;
using WorkSphere.Infrastructure.Persistence;

namespace WorkSphere.API.Services;

public static class DevelopmentDataSeeder
{
    public const string DemoEmail = "demo@worksphere.local";
    public const string DemoPassword = "WorkSphere!2026";

    public static async Task SeedAsync(IServiceProvider services)
    {
        var db = services.GetRequiredService<WorkSphereDbContext>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole<Guid>>>();

        if (await userManager.FindByEmailAsync(DemoEmail) is not null)
            return;

        var roles = new[] { "Admin", "Manager", "Employee" };
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                var roleResult = await roleManager.CreateAsync(new IdentityRole<Guid>
                {
                    Id = Guid.NewGuid(),
                    Name = role,
                    NormalizedName = role.ToUpperInvariant()
                });
                if (!roleResult.Succeeded)
                    throw new InvalidOperationException($"Could not create the {role} role: {string.Join(", ", roleResult.Errors.Select(error => error.Description))}");
            }
        }

        var organization = new Organization("Northstar Studio", "northstar-studio-demo");
        db.Organizations.Add(organization);
        await db.SaveChangesAsync();

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = DemoEmail,
            Email = DemoEmail,
            EmailConfirmed = true,
            FullName = "Alex Morgan",
            OrganizationId = organization.Id
        };
        var userResult = await userManager.CreateAsync(user, DemoPassword);
        if (!userResult.Succeeded)
            throw new InvalidOperationException($"Could not create the demo user: {string.Join(", ", userResult.Errors.Select(error => error.Description))}");

        await userManager.AddToRoleAsync(user, "Admin");

        var employees = new[]
        {
            new Employee(organization.Id, "Alex Morgan", "alex@northstar.example", "Operations Director", "Leadership"),
            new Employee(organization.Id, "Maya Chen", "maya@northstar.example", "Product Designer", "Design"),
            new Employee(organization.Id, "Noah Williams", "noah@northstar.example", "Senior Engineer", "Engineering"),
            new Employee(organization.Id, "Sofia Patel", "sofia@northstar.example", "Project Manager", "Operations"),
            new Employee(organization.Id, "Ethan Brooks", "ethan@northstar.example", "Frontend Developer", "Engineering")
        };
        db.Employees.AddRange(employees);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var website = new Project(organization.Id, "Website experience refresh", "WEB-024", "A focused redesign of the company website and customer journey.", today.AddDays(-18), today.AddDays(24), 42000m);
        website.ChangeStatus(ProjectStatus.Active);
        var operations = new Project(organization.Id, "Operations workspace rollout", "OPS-011", "Standardize internal processes and improve team visibility.", today.AddDays(-8), today.AddDays(38), 28000m);
        operations.ChangeStatus(ProjectStatus.Active);
        var research = new Project(organization.Id, "Customer research sprint", "RES-006", "Interview customers and synthesize product opportunities.", today.AddDays(4), today.AddDays(19), 9000m);
        db.Projects.AddRange(website, operations, research);

        db.Tasks.AddRange(
            new WorkTask(organization.Id, website.Id, "Approve homepage direction", "Review the latest homepage concept with stakeholders.", employees[1].Id, today.AddDays(3), TaskPriority.High),
            new WorkTask(organization.Id, website.Id, "Implement responsive navigation", "Complete desktop and mobile navigation states.", employees[4].Id, today.AddDays(8), TaskPriority.Medium),
            new WorkTask(organization.Id, operations.Id, "Map current approval flow", "Document the existing process and identify hand-off delays.", employees[3].Id, today.AddDays(5), TaskPriority.Urgent),
            new WorkTask(organization.Id, operations.Id, "Prepare team onboarding guide", null, employees[0].Id, today.AddDays(13), TaskPriority.Low));

        await db.SaveChangesAsync();
    }
}
