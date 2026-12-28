using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Dashboard;

public sealed class DashboardService(IWorkSphereDbContext db) : IDashboardService
{
    public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken)
    {
        var totalEmployees = await db.Employees.CountAsync(cancellationToken);
        var activeEmployees = await db.Employees.CountAsync(employee => employee.Status == EmployeeStatus.Active, cancellationToken);
        var totalProjects = await db.Projects.CountAsync(cancellationToken);
        var activeProjects = await db.Projects.CountAsync(project => project.Status == ProjectStatus.Active, cancellationToken);
        var totalTasks = await db.Tasks.CountAsync(cancellationToken);
        var completedTasks = await db.Tasks.CountAsync(task => task.Status == WorkTaskStatus.Done, cancellationToken);
        var openTasks = totalTasks - completedTasks;
        var recentProjectRows = await db.Projects
            .AsNoTracking()
            .OrderByDescending(project => project.CreatedAtUtc)
            .Take(5)
            .Select(project => new
            {
                project.Id,
                project.Name,
                project.Code,
                project.Status,
                project.DueDate
            })
            .ToListAsync(cancellationToken);

        var recentProjects = recentProjectRows
            .Select(project => new RecentProjectDto(
                project.Id,
                project.Name,
                project.Code,
                project.Status.ToString(),
                project.DueDate))
            .ToArray();

        return new DashboardSummaryDto(totalEmployees, activeEmployees, totalProjects, activeProjects, totalTasks, openTasks, completedTasks, recentProjects);
    }
}
