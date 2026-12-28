using WorkSphere.Domain.Common;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Domain.Entities;

/// <summary>A unit of work owned by one organization and attached to one project.</summary>
public sealed class WorkTask : ITenantScoped
{
    private WorkTask() { }

    public WorkTask(
        Guid organizationId,
        Guid projectId,
        string title,
        string? description,
        Guid? assigneeEmployeeId,
        DateOnly dueDate,
        TaskPriority priority)
    {
        if (organizationId == Guid.Empty)
            throw new ArgumentException("A task must belong to an organization.", nameof(organizationId));
        if (projectId == Guid.Empty)
            throw new ArgumentException("A task must belong to a project.", nameof(projectId));

        Id = Guid.NewGuid();
        OrganizationId = organizationId;
        ProjectId = projectId;
        CreatedAtUtc = DateTime.UtcNow;
        Status = WorkTaskStatus.Todo;
        UpdateDetails(title, description, assigneeEmployeeId, dueDate, priority);
    }

    public Guid Id { get; private set; }
    public Guid OrganizationId { get; private set; }
    public Guid ProjectId { get; private set; }
    public Guid? AssigneeEmployeeId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public DateOnly DueDate { get; private set; }
    public TaskPriority Priority { get; private set; }
    public WorkTaskStatus Status { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    public Project? Project { get; private set; }
    public Employee? AssigneeEmployee { get; private set; }

    public void UpdateDetails(
        string title,
        string? description,
        Guid? assigneeEmployeeId,
        DateOnly dueDate,
        TaskPriority priority)
    {
        Title = Required(title, nameof(title), 180);
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (Description?.Length > 2000)
            throw new ArgumentOutOfRangeException(nameof(description), "Description must be 2,000 characters or fewer.");
        if (assigneeEmployeeId == Guid.Empty)
            throw new ArgumentException("Assignee ID must be a valid employee ID.", nameof(assigneeEmployeeId));
        if (!Enum.IsDefined(priority))
            throw new ArgumentOutOfRangeException(nameof(priority));

        AssigneeEmployeeId = assigneeEmployeeId;
        DueDate = dueDate;
        Priority = priority;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public void ChangeStatus(WorkTaskStatus status)
    {
        if (!Enum.IsDefined(status))
            throw new ArgumentOutOfRangeException(nameof(status));

        Status = status;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    private static string Required(string value, string parameterName, int maxLength)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(value, parameterName);
        var normalized = value.Trim();
        if (normalized.Length > maxLength)
            throw new ArgumentOutOfRangeException(parameterName, $"Must be {maxLength} characters or fewer.");
        return normalized;
    }
}
