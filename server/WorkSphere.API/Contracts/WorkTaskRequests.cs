using System.ComponentModel.DataAnnotations;
using WorkSphere.Domain.Enums;

namespace WorkSphere.API.Contracts;

public sealed class SaveWorkTaskRequest
{
    [Required]
    public Guid ProjectId { get; init; }

    [Required, StringLength(180, MinimumLength = 2)]
    public string Title { get; init; } = string.Empty;

    [StringLength(2000)]
    public string? Description { get; init; }

    public Guid? AssigneeEmployeeId { get; init; }
    public DateOnly DueDate { get; init; } = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(7));
    public TaskPriority Priority { get; init; } = TaskPriority.Medium;
}

public sealed class UpdateWorkTaskStatusRequest
{
    public WorkTaskStatus Status { get; init; }
}
