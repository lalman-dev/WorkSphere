using WorkSphere.Domain.Common;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Domain.Entities;

public sealed class Project : ITenantScoped
{
    private Project() { }

    public Project(
        Guid organizationId,
        string name,
        string code,
        string? description,
        DateOnly startDate,
        DateOnly dueDate,
        decimal? budget)
    {
        if (organizationId == Guid.Empty)
        {
            throw new ArgumentException("A project must belong to an organization.", nameof(organizationId));
        }

        Id = Guid.NewGuid();
        OrganizationId = organizationId;
        CreatedAtUtc = DateTime.UtcNow;
        Status = ProjectStatus.Planning;
        UpdateDetails(name, code, description, startDate, dueDate, budget);
    }

    public Guid Id { get; private set; }
    public Guid OrganizationId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Code { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public DateOnly StartDate { get; private set; }
    public DateOnly DueDate { get; private set; }
    public decimal? Budget { get; private set; }
    public ProjectStatus Status { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    public void UpdateDetails(
        string name,
        string code,
        string? description,
        DateOnly startDate,
        DateOnly dueDate,
        decimal? budget)
    {
        Name = Required(name, nameof(name), 160);
        Code = Required(code, nameof(code), 24).ToUpperInvariant();
        if (dueDate < startDate)
        {
            throw new ArgumentException("The due date cannot be earlier than the start date.", nameof(dueDate));
        }

        if (budget.HasValue && budget.Value < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(budget), "Budget cannot be negative.");
        }

        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (Description?.Length > 2000)
        {
            throw new ArgumentOutOfRangeException(nameof(description), "Description must be 2,000 characters or fewer.");
        }

        StartDate = startDate;
        DueDate = dueDate;
        Budget = budget;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public void ChangeStatus(ProjectStatus status)
    {
        if (!Enum.IsDefined(status))
        {
            throw new ArgumentOutOfRangeException(nameof(status));
        }

        Status = status;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    private static string Required(string value, string parameterName, int maxLength)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(value, parameterName);
        var normalized = value.Trim();
        if (normalized.Length > maxLength)
        {
            throw new ArgumentOutOfRangeException(parameterName, $"Must be {maxLength} characters or fewer.");
        }

        return normalized;
    }
}
