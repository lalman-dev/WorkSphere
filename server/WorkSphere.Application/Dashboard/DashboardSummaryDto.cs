namespace WorkSphere.Application.Dashboard;

public sealed record DashboardSummaryDto(
    int TotalEmployees,
    int ActiveEmployees,
    int TotalProjects,
    int ActiveProjects,
    int TotalTasks,
    int OpenTasks,
    int CompletedTasks,
    IReadOnlyList<RecentProjectDto> RecentProjects);

public sealed record RecentProjectDto(
    Guid Id,
    string Name,
    string Code,
    string Status,
    DateOnly DueDate);
