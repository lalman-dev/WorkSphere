using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Tests;

public sealed class TaskTests
{
    [Fact]
    public void Create_NormalizesTitleAndStartsAsTodo()
    {
        var task = new WorkTask(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "  Review homepage  ",
            "Check desktop and mobile layouts.",
            null,
            new DateOnly(2026, 12, 31),
            TaskPriority.High);

        Assert.Equal("Review homepage", task.Title);
        Assert.Equal(WorkTaskStatus.Todo, task.Status);
        Assert.Equal(TaskPriority.High, task.Priority);
    }

    [Fact]
    public void Create_RejectsMissingOrganizationOrProject()
    {
        var projectId = Guid.NewGuid();
        Assert.Throws<ArgumentException>(() => new WorkTask(
            Guid.Empty, projectId, "Review homepage", null, null, DateOnly.FromDateTime(DateTime.UtcNow), TaskPriority.Low));
        Assert.Throws<ArgumentException>(() => new WorkTask(
            Guid.NewGuid(), Guid.Empty, "Review homepage", null, null, DateOnly.FromDateTime(DateTime.UtcNow), TaskPriority.Low));
    }

    [Fact]
    public void ChangeStatus_RejectsUndefinedValues()
    {
        var task = new WorkTask(
            Guid.NewGuid(), Guid.NewGuid(), "Review homepage", null, null,
            DateOnly.FromDateTime(DateTime.UtcNow), TaskPriority.Medium);

        Assert.Throws<ArgumentOutOfRangeException>(() => task.ChangeStatus((WorkTaskStatus)99));
    }
}
