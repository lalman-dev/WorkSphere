using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Application.Common;
using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Tasks;

public sealed class WorkTaskService(IWorkSphereDbContext db, ICurrentOrganization currentOrganization) : IWorkTaskService
{
    public async Task<PagedResult<WorkTaskDto>> GetAllAsync(
        string? search,
        Guid? projectId,
        int page,
        int pageSize,
        CancellationToken cancellationToken)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Tasks.AsNoTracking();
        if (projectId.HasValue)
            query = query.Where(task => task.ProjectId == projectId.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(task => task.Title.Contains(term) ||
                (task.Description != null && task.Description.Contains(term)));
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var rows = await query
            .OrderBy(task => task.Status == WorkTaskStatus.Done)
            .ThenBy(task => task.DueDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(task => new WorkTaskDto(
                task.Id,
                task.ProjectId,
                task.Project == null ? "" : task.Project.Name,
                task.Title,
                task.Description,
                task.AssigneeEmployeeId,
                task.AssigneeEmployee == null ? null : task.AssigneeEmployee.FullName,
                task.DueDate,
                task.Priority,
                task.Status,
                task.CreatedAtUtc,
                task.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        return new PagedResult<WorkTaskDto>(rows, page, pageSize, totalCount);
    }

    public async Task<WorkTaskDto> CreateAsync(
        Guid projectId,
        string title,
        string? description,
        Guid? assigneeEmployeeId,
        DateOnly dueDate,
        TaskPriority priority,
        CancellationToken cancellationToken)
    {
        var organizationId = GetOrganizationId();
        await EnsureReferencesAsync(projectId, assigneeEmployeeId, cancellationToken);

        var task = new WorkTask(organizationId, projectId, title, description, assigneeEmployeeId, dueDate, priority);
        db.Tasks.Add(task);
        await db.SaveChangesAsync(cancellationToken);
        return await GetByIdAsync(task.Id, cancellationToken);
    }

    public async Task<WorkTaskDto> UpdateAsync(
        Guid id,
        Guid projectId,
        string title,
        string? description,
        Guid? assigneeEmployeeId,
        DateOnly dueDate,
        TaskPriority priority,
        CancellationToken cancellationToken)
    {
        var task = await db.Tasks.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Task was not found.");
        await EnsureReferencesAsync(projectId, assigneeEmployeeId, cancellationToken);
        if (task.ProjectId != projectId)
            throw new ConflictException("Moving a task to another project is not supported. Create a new task instead.");

        task.UpdateDetails(title, description, assigneeEmployeeId, dueDate, priority);
        await db.SaveChangesAsync(cancellationToken);
        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task<WorkTaskDto> ChangeStatusAsync(Guid id, WorkTaskStatus status, CancellationToken cancellationToken)
    {
        var task = await db.Tasks.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Task was not found.");
        task.ChangeStatus(status);
        await db.SaveChangesAsync(cancellationToken);
        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var task = await db.Tasks.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Task was not found.");
        db.Tasks.Remove(task);
        await db.SaveChangesAsync(cancellationToken);
    }

    private async Task<WorkTaskDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var result = await db.Tasks.AsNoTracking()
            .Where(task => task.Id == id)
            .Select(task => new WorkTaskDto(
                task.Id,
                task.ProjectId,
                task.Project == null ? "" : task.Project.Name,
                task.Title,
                task.Description,
                task.AssigneeEmployeeId,
                task.AssigneeEmployee == null ? null : task.AssigneeEmployee.FullName,
                task.DueDate,
                task.Priority,
                task.Status,
                task.CreatedAtUtc,
                task.UpdatedAtUtc))
            .SingleOrDefaultAsync(cancellationToken);

        return result ?? throw new NotFoundException("Task was not found.");
    }

    private async Task EnsureReferencesAsync(Guid projectId, Guid? assigneeEmployeeId, CancellationToken cancellationToken)
    {
        if (!await db.Projects.AnyAsync(project => project.Id == projectId, cancellationToken))
            throw new NotFoundException("Project was not found in your organization.");

        if (assigneeEmployeeId.HasValue &&
            !await db.Employees.AnyAsync(employee => employee.Id == assigneeEmployeeId.Value, cancellationToken))
            throw new NotFoundException("Assignee was not found in your organization.");
    }

    private Guid GetOrganizationId() => currentOrganization.OrganizationId
        ?? throw new UnauthorizedAccessException("A valid organization context is required.");
}
