using System.ComponentModel.DataAnnotations;

namespace WorkSphere.API.Contracts;

public sealed class SaveEmployeeRequest
{
    [Required, StringLength(120, MinimumLength = 2)]
    public string FullName { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(120, MinimumLength = 2)]
    public string JobTitle { get; init; } = string.Empty;

    [StringLength(100)]
    public string? Department { get; init; }
}
