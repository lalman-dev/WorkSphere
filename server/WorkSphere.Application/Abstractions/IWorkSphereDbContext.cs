using Microsoft.EntityFrameworkCore;
using WorkSphere.Domain.Entities;

namespace WorkSphere.Application.Abstractions;

public interface IWorkSphereDbContext
{
    DbSet<Organization> Organizations { get; }
    DbSet<Employee> Employees { get; }
    DbSet<Project> Projects { get; }
    DbSet<WorkTask> Tasks { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
