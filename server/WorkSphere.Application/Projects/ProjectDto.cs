using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Projects;

public sealed record ProjectDto(
    Guid Id,
    string Name,
    string Code,
    string? Description,
    DateOnly StartDate,
    DateOnly DueDate,
    decimal? Budget,
    ProjectStatus Status,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
