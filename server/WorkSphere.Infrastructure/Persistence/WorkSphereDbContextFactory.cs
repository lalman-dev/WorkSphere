using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using WorkSphere.Application.Abstractions;

namespace WorkSphere.Infrastructure.Persistence;

public sealed class WorkSphereDbContextFactory : IDesignTimeDbContextFactory<WorkSphereDbContext>
{
    public WorkSphereDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__WorkSphere")
            ?? "Data Source=App_Data/worksphere.design.db";

        var options = new DbContextOptionsBuilder<WorkSphereDbContext>()
            .UseSqlite(connectionString)
            .Options;

        return new WorkSphereDbContext(options, new DesignTimeOrganizationContext());
    }
}

