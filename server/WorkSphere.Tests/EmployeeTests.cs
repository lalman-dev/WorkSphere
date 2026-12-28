using WorkSphere.Domain.Entities;
using WorkSphere.Domain.Enums;

namespace WorkSphere.Tests;

public sealed class EmployeeTests
{
    [Fact]
    public void Create_NormalizesEmailAndSetsActiveStatus()
    {
        var employee = new Employee(
            Guid.NewGuid(),
            "  Alex Morgan  ",
            " ALEX@EXAMPLE.COM ",
            "Product Manager",
            "Product");

        Assert.Equal("Alex Morgan", employee.FullName);
        Assert.Equal("alex@example.com", employee.Email);
        Assert.Equal(EmployeeStatus.Active, employee.Status);
        Assert.NotEqual(Guid.Empty, employee.Id);
    }

    [Fact]
    public void Create_RejectsMissingOrganization()
    {
        Assert.Throws<ArgumentException>(() => new Employee(
            Guid.Empty,
            "Alex Morgan",
            "alex@example.com",
            "Product Manager",
            "Product"));
    }

    [Fact]
    public void UpdateDetails_RejectsInvalidEmail()
    {
        var employee = new Employee(
            Guid.NewGuid(),
            "Alex Morgan",
            "alex@example.com",
            "Product Manager",
            "Product");

        Assert.Throws<ArgumentException>(() => employee.UpdateDetails(
            "Alex Morgan",
            "not-an-email",
            "Product Manager",
            "Product"));
    }
}
