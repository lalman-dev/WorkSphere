using WorkSphere.Application.Common;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Projects;

public interface IProjectService
{
    Task<PagedResult<ProjectDto>> GetAllAsync(string? search, int page, int pageSize, CancellationToken cancellationToken);
    Task<ProjectDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<ProjectDto> CreateAsync(string name, string code, string? description, DateOnly startDate, DateOnly dueDate, decimal? budget, ProjectStatus status, CancellationToken cancellationToken);
    Task<ProjectDto> UpdateAsync(Guid id, string name, string code, string? description, DateOnly startDate, DateOnly dueDate, decimal? budget, ProjectStatus status, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
