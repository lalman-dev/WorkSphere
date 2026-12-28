using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;
using WorkSphere.Infrastructure.Persistence;

namespace WorkSphere.Tests;

public sealed class TenantIsolationTests
{
    [Fact]
    public async Task QueryFilters_OnlyReturnRecordsForCurrentOrganization()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var firstOrganization = new Organization("First Co", "first-co");
        var secondOrganization = new Organization("Second Co", "second-co");
        var options = new DbContextOptionsBuilder<WorkSphereDbContext>()
            .UseSqlite(connection)
            .Options;

        await using (var setupContext = new WorkSphereDbContext(options, new TestOrganizationContext(null)))
        {
            await setupContext.Database.EnsureCreatedAsync();
            setupContext.Organizations.AddRange(firstOrganization, secondOrganization);
            await setupContext.SaveChangesAsync();
        }

        await SeedOrganizationAsync(options, firstOrganization.Id, "First");
        await SeedOrganizationAsync(options, secondOrganization.Id, "Second");

        await using var firstContext = new WorkSphereDbContext(options, new TestOrganizationContext(firstOrganization.Id));
        await using var secondContext = new WorkSphereDbContext(options, new TestOrganizationContext(secondOrganization.Id));

        Assert.Equal("First", Assert.Single(await firstContext.Employees.ToListAsync()).FullName);
        Assert.Equal("Second", Assert.Single(await secondContext.Employees.ToListAsync()).FullName);
        Assert.Equal("First project", Assert.Single(await firstContext.Projects.ToListAsync()).Name);
        Assert.Equal("Second project", Assert.Single(await secondContext.Projects.ToListAsync()).Name);
        Assert.Equal("First task", Assert.Single(await firstContext.Tasks.ToListAsync()).Title);
        Assert.Equal("Second task", Assert.Single(await secondContext.Tasks.ToListAsync()).Title);
    }

    [Fact]
    public async Task SaveChanges_RejectsCrossTenantInsert()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var currentOrganizationId = Guid.NewGuid();
        var otherOrganizationId = Guid.NewGuid();
        var options = new DbContextOptionsBuilder<WorkSphereDbContext>().UseSqlite(connection).Options;
        await using var context = new WorkSphereDbContext(options, new TestOrganizationContext(currentOrganizationId));
        await context.Database.EnsureCreatedAsync();
        context.Employees.Add(new Employee(otherOrganizationId, "Ari Kim", "ari@other.example", "Designer", "Design"));

        Assert.Throws<UnauthorizedAccessException>(() => context.SaveChanges());
    }

    [Fact]
    public async Task SaveChanges_RejectsChangingRecordOrganization()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var organization = new Organization("Current Co", "current-co");
        var organizationId = organization.Id;
        var otherOrganizationId = Guid.NewGuid();
        var options = new DbContextOptionsBuilder<WorkSphereDbContext>().UseSqlite(connection).Options;

        await using (var setupContext = new WorkSphereDbContext(options, new TestOrganizationContext(null)))
        {
            await setupContext.Database.EnsureCreatedAsync();
            setupContext.Organizations.Add(organization);
            await setupContext.SaveChangesAsync();
            var employee = new Employee(organizationId, "Alex Morgan", "alex@example.test", "Designer", "Design");
            setupContext.Employees.Add(employee);
            await setupContext.SaveChangesAsync();
        }

        await using var context = new WorkSphereDbContext(options, new TestOrganizationContext(organizationId));
        var record = await context.Employees.SingleAsync();
        context.Entry(record).Property(nameof(Employee.OrganizationId)).CurrentValue = otherOrganizationId;

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() => context.SaveChangesAsync());
    }

    private static async Task SeedOrganizationAsync(
        DbContextOptions<WorkSphereDbContext> options,
        Guid organizationId,
        string label)
    {
        await using var context = new WorkSphereDbContext(options, new TestOrganizationContext(organizationId));
        var employee = new Employee(organizationId, $"{label}", $"{label.ToLowerInvariant()}@example.test", "Designer", "Design");
        var project = new Project(
            organizationId,
            $"{label} project",
            $"{label[..1].ToUpperInvariant()}-001",
            null,
            new DateOnly(2026, 1, 1),
            new DateOnly(2026, 2, 1),
            null);
        var task = new WorkTask(
            organizationId,
            project.Id,
            $"{label} task",
            null,
            employee.Id,
            new DateOnly(2026, 1, 20),
            TaskPriority.Medium);

        context.Employees.Add(employee);
        context.Projects.Add(project);
        context.Tasks.Add(task);
        await context.SaveChangesAsync();
    }

    private sealed class TestOrganizationContext(Guid? organizationId) : ICurrentOrganization
    {
        public Guid? OrganizationId => organizationId;
        public Guid? UserId => null;
    }
}
