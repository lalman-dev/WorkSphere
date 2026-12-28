using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Application.Common;
using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Projects;

public sealed class ProjectService(IWorkSphereDbContext db, ICurrentOrganization currentOrganization) : IProjectService
{
    public async Task<PagedResult<ProjectDto>> GetAllAsync(
        string? search,
        int page,
        int pageSize,
        CancellationToken cancellationToken)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Projects.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(project => project.Name.Contains(term) || project.Code.Contains(term));
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(project => project.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(project => new ProjectDto(
                project.Id,
                project.Name,
                project.Code,
                project.Description,
                project.StartDate,
                project.DueDate,
                project.Budget,
                project.Status,
                project.CreatedAtUtc,
                project.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        return new PagedResult<ProjectDto>(items, page, pageSize, totalCount);
    }

    public async Task<ProjectDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var project = await db.Projects.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken);
        return project is null ? throw new NotFoundException("Project was not found.") : ToDto(project);
    }

    public async Task<ProjectDto> CreateAsync(
        string name,
        string code,
        string? description,
        DateOnly startDate,
        DateOnly dueDate,
        decimal? budget,
        ProjectStatus status,
        CancellationToken cancellationToken)
    {
        var organizationId = GetOrganizationId();
        var normalizedCode = code.Trim().ToUpperInvariant();
        if (await db.Projects.AnyAsync(item => item.Code == normalizedCode, cancellationToken))
        {
            throw new ConflictException("A project with this code already exists in your organization.");
        }

        var project = new Project(organizationId, name, normalizedCode, description, startDate, dueDate, budget);
        project.ChangeStatus(status);
        db.Projects.Add(project);
        await db.SaveChangesAsync(cancellationToken);
        return ToDto(project);
    }

    public async Task<ProjectDto> UpdateAsync(
        Guid id,
        string name,
        string code,
        string? description,
        DateOnly startDate,
        DateOnly dueDate,
        decimal? budget,
        ProjectStatus status,
        CancellationToken cancellationToken)
    {
        var project = await db.Projects.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Project was not found.");

        var normalizedCode = code.Trim().ToUpperInvariant();
        if (await db.Projects.AnyAsync(item => item.Id != id && item.Code == normalizedCode, cancellationToken))
        {
            throw new ConflictException("A project with this code already exists in your organization.");
        }

        project.UpdateDetails(name, normalizedCode, description, startDate, dueDate, budget);
        project.ChangeStatus(status);
        await db.SaveChangesAsync(cancellationToken);
        return ToDto(project);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var project = await db.Projects.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Project was not found.");

        db.Projects.Remove(project);
        await db.SaveChangesAsync(cancellationToken);
    }

    private Guid GetOrganizationId() => currentOrganization.OrganizationId
        ?? throw new UnauthorizedAccessException("A valid organization context is required.");

    private static ProjectDto ToDto(Project project) => new(
        project.Id,
        project.Name,
        project.Code,
        project.Description,
        project.StartDate,
        project.DueDate,
        project.Budget,
        project.Status,
        project.CreatedAtUtc,
        project.UpdatedAtUtc);
}
