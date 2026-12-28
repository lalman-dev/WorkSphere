using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Tests;

public sealed class ProjectTests
{
    [Fact]
    public void Create_NormalizesCodeAndStartsInPlanning()
    {
        var project = new Project(
            Guid.NewGuid(),
            "Website Redesign",
            " web-01 ",
            "Company website refresh",
            new DateOnly(2026, 1, 1),
            new DateOnly(2026, 3, 1),
            25000m);

        Assert.Equal("WEB-01", project.Code);
        Assert.Equal(ProjectStatus.Planning, project.Status);
        Assert.Equal(25000m, project.Budget);
    }

    [Fact]
    public void Create_RejectsDueDateEarlierThanStartDate()
    {
        Assert.Throws<ArgumentException>(() => new Project(
            Guid.NewGuid(),
            "Website Redesign",
            "WEB-01",
            null,
            new DateOnly(2026, 3, 1),
            new DateOnly(2026, 1, 1),
            null));
    }

    [Fact]
    public void Create_RejectsNegativeBudget()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new Project(
            Guid.NewGuid(),
            "Website Redesign",
            "WEB-01",
            null,
            new DateOnly(2026, 1, 1),
            new DateOnly(2026, 3, 1),
            -1m));
    }
}
