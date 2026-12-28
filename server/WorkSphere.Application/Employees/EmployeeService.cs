using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Application.Common;
using WorkSphere.Domain.Entities;

namespace WorkSphere.Application.Employees;

public sealed class EmployeeService(IWorkSphereDbContext db, ICurrentOrganization currentOrganization) : IEmployeeService
{
    public async Task<PagedResult<EmployeeDto>> GetAllAsync(
        string? search,
        int page,
        int pageSize,
        CancellationToken cancellationToken)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Employees.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(employee =>
                employee.FullName.Contains(term) ||
                employee.Email.Contains(term) ||
                employee.JobTitle.Contains(term) ||
                (employee.Department != null && employee.Department.Contains(term)));
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderBy(employee => employee.FullName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(employee => new EmployeeDto(
                employee.Id,
                employee.FullName,
                employee.Email,
                employee.JobTitle,
                employee.Department,
                employee.Status,
                employee.CreatedAtUtc,
                employee.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        return new PagedResult<EmployeeDto>(items, page, pageSize, totalCount);
    }

    public async Task<EmployeeDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken);

        return employee is null ? throw new NotFoundException("Employee was not found.") : ToDto(employee);
    }

    public async Task<EmployeeDto> CreateAsync(
        string fullName,
        string email,
        string jobTitle,
        string? department,
        CancellationToken cancellationToken)
    {
        var organizationId = GetOrganizationId();
        var normalizedEmail = email.Trim().ToLowerInvariant();
        if (await db.Employees.AnyAsync(item => item.Email == normalizedEmail, cancellationToken))
        {
            throw new ConflictException("An employee with this email already exists in your organization.");
        }

        var employee = new Employee(organizationId, fullName, normalizedEmail, jobTitle, department);
        db.Employees.Add(employee);
        await db.SaveChangesAsync(cancellationToken);
        return ToDto(employee);
    }

    public async Task<EmployeeDto> UpdateAsync(
        Guid id,
        string fullName,
        string email,
        string jobTitle,
        string? department,
        CancellationToken cancellationToken)
    {
        var employee = await db.Employees.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Employee was not found.");

        var normalizedEmail = email.Trim().ToLowerInvariant();
        if (await db.Employees.AnyAsync(item => item.Id != id && item.Email == normalizedEmail, cancellationToken))
        {
            throw new ConflictException("An employee with this email already exists in your organization.");
        }

        employee.UpdateDetails(fullName, normalizedEmail, jobTitle, department);
        await db.SaveChangesAsync(cancellationToken);
        return ToDto(employee);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new NotFoundException("Employee was not found.");

        db.Employees.Remove(employee);
        await db.SaveChangesAsync(cancellationToken);
    }

    private Guid GetOrganizationId() => currentOrganization.OrganizationId
        ?? throw new UnauthorizedAccessException("A valid organization context is required.");

    private static EmployeeDto ToDto(Employee employee) => new(
        employee.Id,
        employee.FullName,
        employee.Email,
        employee.JobTitle,
        employee.Department,
        employee.Status,
        employee.CreatedAtUtc,
        employee.UpdatedAtUtc);
}
