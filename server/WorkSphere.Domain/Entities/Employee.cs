using WorkSphere.Domain.Common;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Domain.Entities;

public sealed class Employee : ITenantScoped
{
    private Employee() { }

    public Employee(
        Guid organizationId,
        string fullName,
        string email,
        string jobTitle,
        string? department)
    {
        if (organizationId == Guid.Empty)
        {
            throw new ArgumentException("An employee must belong to an organization.", nameof(organizationId));
        }

        Id = Guid.NewGuid();
        OrganizationId = organizationId;
        CreatedAtUtc = DateTime.UtcNow;
        UpdateDetails(fullName, email, jobTitle, department);
        Status = EmployeeStatus.Active;
    }

    public Guid Id { get; private set; }
    public Guid OrganizationId { get; private set; }
    public string FullName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string JobTitle { get; private set; } = string.Empty;
    public string? Department { get; private set; }
    public EmployeeStatus Status { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    public void UpdateDetails(string fullName, string email, string jobTitle, string? department)
    {
        FullName = Required(fullName, nameof(fullName), 120);
        Email = NormalizeEmail(email);
        JobTitle = Required(jobTitle, nameof(jobTitle), 120);
        Department = string.IsNullOrWhiteSpace(department) ? null : Required(department, nameof(department), 100);
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public void ChangeStatus(EmployeeStatus status)
    {
        if (!Enum.IsDefined(status))
        {
            throw new ArgumentOutOfRangeException(nameof(status));
        }

        Status = status;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    private static string NormalizeEmail(string email)
    {
        var normalized = Required(email, nameof(email), 254).ToLowerInvariant();
        if (!normalized.Contains('@') || normalized.StartsWith('@') || normalized.EndsWith('@'))
        {
            throw new ArgumentException("A valid email address is required.", nameof(email));
        }

        return normalized;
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
