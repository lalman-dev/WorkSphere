using WorkSphere.Application.Common;

namespace WorkSphere.Application.Employees;

public interface IEmployeeService
{
    Task<PagedResult<EmployeeDto>> GetAllAsync(string? search, int page, int pageSize, CancellationToken cancellationToken);
    Task<EmployeeDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<EmployeeDto> CreateAsync(string fullName, string email, string jobTitle, string? department, CancellationToken cancellationToken);
    Task<EmployeeDto> UpdateAsync(Guid id, string fullName, string email, string jobTitle, string? department, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
