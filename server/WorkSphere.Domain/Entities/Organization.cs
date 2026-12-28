namespace WorkSphere.Domain.Entities;

public sealed class Organization
{
    private Organization() { }

    public Organization(string name, string slug)
    {
        Id = Guid.NewGuid();
        Name = Required(name, nameof(name), 160);
        Slug = Required(slug, nameof(slug), 180);
        CreatedAtUtc = DateTime.UtcNow;
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Slug { get; private set; } = string.Empty;
    public DateTime CreatedAtUtc { get; private set; }

    public void Rename(string name) => Name = Required(name, nameof(name), 160);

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
