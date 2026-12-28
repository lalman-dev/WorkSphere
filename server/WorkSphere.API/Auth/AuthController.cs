using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Security;
using WorkSphere.Domain.Entities;
using WorkSphere.Infrastructure.Identity;
using WorkSphere.Infrastructure.Persistence;

namespace WorkSphere.API.Auth;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    UserManager<ApplicationUser> userManager,
    RoleManager<IdentityRole<Guid>> roleManager,
    SignInManager<ApplicationUser> signInManager,
    WorkSphereDbContext db,
    IJwtTokenService tokenService) : ControllerBase
{
    private static readonly string[] DefaultRoles = ["Admin", "Manager", "Employee"];

    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();
        if (await userManager.FindByEmailAsync(email) is not null)
        {
            return Conflict(new ProblemDetails
            {
                Title = "Account already exists",
                Detail = "An account with this email address already exists.",
                Status = StatusCodes.Status409Conflict
            });
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var organizationName = request.OrganizationName.Trim();
        var slugBase = Regex.Replace(organizationName.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
        if (string.IsNullOrWhiteSpace(slugBase))
        {
            slugBase = "organization";
        }

        var suffix = Guid.NewGuid().ToString("N")[..8];
        var slugPrefix = slugBase[..Math.Min(slugBase.Length, 170)];
        var slug = $"{slugPrefix}-{suffix}";
        var organization = new Organization(organizationName, slug);
        db.Organizations.Add(organization);
        await db.SaveChangesAsync(cancellationToken);

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = email,
            Email = email,
            FullName = request.FullName.Trim(),
            OrganizationId = organization.Id
        };

        var createUser = await userManager.CreateAsync(user, request.Password);
        if (!createUser.Succeeded)
        {
            return IdentityValidationProblem(createUser);
        }

        foreach (var roleName in DefaultRoles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                var roleResult = await roleManager.CreateAsync(new IdentityRole<Guid>
                {
                    Id = Guid.NewGuid(),
                    Name = roleName,
                    NormalizedName = roleName.ToUpperInvariant()
                });

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException("Default application roles could not be initialized.");
                }
            }
        }

        var addRole = await userManager.AddToRoleAsync(user, "Admin");
        if (!addRole.Succeeded)
        {
            throw new InvalidOperationException("The organization administrator role could not be assigned.");
        }

        var roles = await userManager.GetRolesAsync(user);
        var token = tokenService.Create(user.Id, organization.Id, email, user.FullName, roles);
        await transaction.CommitAsync(cancellationToken);

        return Created("/api/auth/me", new AuthResponse(
            token.Value,
            token.ExpiresAtUtc,
            new UserSummary(user.Id, user.FullName, email, organization.Id, roles.ToArray())));
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Title = "Invalid credentials",
                Detail = "The email or password is incorrect.",
                Status = StatusCodes.Status401Unauthorized
            });
        }

        var signInResult = await signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (!signInResult.Succeeded)
        {
            return Unauthorized(new ProblemDetails
            {
                Title = "Invalid credentials",
                Detail = "The email or password is incorrect, or the account is temporarily locked.",
                Status = StatusCodes.Status401Unauthorized
            });
        }

        var roles = await userManager.GetRolesAsync(user);
        var token = tokenService.Create(user.Id, user.OrganizationId, user.Email!, user.FullName, roles);
        return Ok(new AuthResponse(
            token.Value,
            token.ExpiresAtUtc,
            new UserSummary(user.Id, user.FullName, user.Email!, user.OrganizationId, roles.ToArray())));
    }

    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(typeof(UserSummary), StatusCodes.Status200OK)]
    public async Task<ActionResult<UserSummary>> Me()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var user = await userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return Unauthorized();
        }

        var roles = await userManager.GetRolesAsync(user);
        return Ok(new UserSummary(user.Id, user.FullName, user.Email!, user.OrganizationId, roles.ToArray()));
    }

    private ActionResult<AuthResponse> IdentityValidationProblem(IdentityResult result)
    {
        var errors = result.Errors
            .GroupBy(error => error.Code)
            .ToDictionary(group => group.Key, group => group.Select(error => error.Description).ToArray());
        return ValidationProblem(new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "One or more validation errors occurred."
        });
    }
}
