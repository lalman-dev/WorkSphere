using WorkSphere.Application.Common;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Tasks;

public interface IWorkTaskService
{
    Task<PagedResult<WorkTaskDto>> GetAllAsync(string? search, Guid? projectId, int page, int pageSize, CancellationToken cancellationToken);
    Task<WorkTaskDto> CreateAsync(Guid projectId, string title, string? description, Guid? assigneeEmployeeId, DateOnly dueDate, TaskPriority priority, CancellationToken cancellationToken);
    Task<WorkTaskDto> UpdateAsync(Guid id, Guid projectId, string title, string? description, Guid? assigneeEmployeeId, DateOnly dueDate, TaskPriority priority, CancellationToken cancellationToken);
    Task<WorkTaskDto> ChangeStatusAsync(Guid id, WorkTaskStatus status, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
