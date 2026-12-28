using System.ComponentModel.DataAnnotations;
using WorkSphere.Domain.Enums;

namespace WorkSphere.API.Contracts;

public sealed class SaveProjectRequest
{
    [Required, StringLength(160, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, RegularExpression("^[A-Za-z0-9-]{2,24}$")]
    public string Code { get; init; } = string.Empty;

    [StringLength(2000)]
    public string? Description { get; init; }

    public DateOnly StartDate { get; init; } = DateOnly.FromDateTime(DateTime.UtcNow);
    public DateOnly DueDate { get; init; } = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(30));

    [Range(typeof(decimal), "0", "999999999999")]
    public decimal? Budget { get; init; }

    public ProjectStatus Status { get; init; } = ProjectStatus.Planning;
}
