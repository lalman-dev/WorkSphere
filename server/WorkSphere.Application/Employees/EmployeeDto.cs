using WorkSphere.Domain.Enums;

namespace WorkSphere.Application.Employees;

public sealed record EmployeeDto(
    Guid Id,
    string FullName,
    string Email,
    string JobTitle,
    string? Department,
    EmployeeStatus Status,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
