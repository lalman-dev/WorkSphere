using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WorkSphere.API.Contracts;
using WorkSphere.Application.Common;
using WorkSphere.Application.Tasks;

namespace WorkSphere.API.Controllers;

[ApiController]
[Authorize]
[Route("api/tasks")]
public sealed class TasksController(IWorkTaskService taskService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<WorkTaskDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] Guid? projectId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        CancellationToken cancellationToken = default)
    {
        return Ok(await taskService.GetAllAsync(search, projectId, page, pageSize, cancellationToken));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<ActionResult<WorkTaskDto>> Create(SaveWorkTaskRequest request, CancellationToken cancellationToken)
    {
        var task = await taskService.CreateAsync(
            request.ProjectId,
            request.Title,
            request.Description,
            request.AssigneeEmployeeId,
            request.DueDate,
            request.Priority,
            cancellationToken);
        return Created($"/api/tasks/{task.Id}", task);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<ActionResult<WorkTaskDto>> Update(Guid id, SaveWorkTaskRequest request, CancellationToken cancellationToken)
    {
        var task = await taskService.UpdateAsync(
            id,
            request.ProjectId,
            request.Title,
            request.Description,
            request.AssigneeEmployeeId,
            request.DueDate,
            request.Priority,
            cancellationToken);
        return Ok(task);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<ActionResult<WorkTaskDto>> ChangeStatus(Guid id, UpdateWorkTaskStatusRequest request, CancellationToken cancellationToken)
    {
        return Ok(await taskService.ChangeStatusAsync(id, request.Status, cancellationToken));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await taskService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
