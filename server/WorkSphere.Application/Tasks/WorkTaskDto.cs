using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Tasks;

public sealed record WorkTaskDto(
    Guid Id,
    Guid ProjectId,
    string ProjectName,
    string Title,
    string? Description,
    Guid? AssigneeEmployeeId,
    string? AssigneeName,
    DateOnly DueDate,
    TaskPriority Priority,
    WorkTaskStatus Status,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
