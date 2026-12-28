using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using WorkSphere.Application.Abstractions;
using WorkSphere.Domain.Common;
using WorkSphere.Domain.Entities;
using WorkSphere.Infrastructure.Identity;

namespace WorkSphere.Infrastructure.Persistence;

public sealed class WorkSphereDbContext(
    DbContextOptions<WorkSphereDbContext> options,
    ICurrentOrganization currentOrganization)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options), IWorkSphereDbContext
{
    public Guid? CurrentOrganizationId => currentOrganization.OrganizationId;

    public DbSet<Organization> Organizations => Set<Organization>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<WorkTask> Tasks => Set<WorkTask>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Organization>(entity =>
        {
            entity.ToTable("Organizations");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Name).HasMaxLength(160).IsRequired();
            entity.Property(item => item.Slug).HasMaxLength(180).IsRequired();
            entity.HasIndex(item => item.Slug).IsUnique();
        });

        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(item => item.FullName).HasMaxLength(160).IsRequired();
            entity.HasOne(item => item.Organization)
                .WithMany()
                .HasForeignKey(item => item.OrganizationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(item => item.OrganizationId);
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.ToTable("Employees");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.FullName).HasMaxLength(120).IsRequired();
            entity.Property(item => item.Email).HasMaxLength(254).IsRequired();
            entity.Property(item => item.JobTitle).HasMaxLength(120).IsRequired();
            entity.Property(item => item.Department).HasMaxLength(100);
            entity.Property(item => item.Status).HasConversion<string>().HasMaxLength(24);
            entity.HasOne<Organization>()
                .WithMany()
                .HasForeignKey(item => item.OrganizationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(item => new { item.OrganizationId, item.Email }).IsUnique();
            entity.HasIndex(item => new { item.OrganizationId, item.FullName });
            entity.HasQueryFilter(item => CurrentOrganizationId.HasValue && item.OrganizationId == CurrentOrganizationId.Value);
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.ToTable("Projects");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Name).HasMaxLength(160).IsRequired();
            entity.Property(item => item.Code).HasMaxLength(24).IsRequired();
            entity.Property(item => item.Description).HasMaxLength(2000);
            entity.Property(item => item.Budget).HasPrecision(18, 2);
            entity.Property(item => item.Status).HasConversion<string>().HasMaxLength(24);
            entity.HasOne<Organization>()
                .WithMany()
                .HasForeignKey(item => item.OrganizationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(item => new { item.OrganizationId, item.Code }).IsUnique();
            entity.HasIndex(item => new { item.OrganizationId, item.CreatedAtUtc });
            entity.HasQueryFilter(item => CurrentOrganizationId.HasValue && item.OrganizationId == CurrentOrganizationId.Value);
        });

        modelBuilder.Entity<WorkTask>(entity =>
        {
            entity.ToTable("Tasks");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Title).HasMaxLength(180).IsRequired();
            entity.Property(item => item.Description).HasMaxLength(2000);
            entity.Property(item => item.Status).HasConversion<string>().HasMaxLength(24);
            entity.Property(item => item.Priority).HasConversion<string>().HasMaxLength(24);
            entity.HasOne(item => item.Project)
                .WithMany()
                .HasForeignKey(item => item.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.AssigneeEmployee)
                .WithMany()
                .HasForeignKey(item => item.AssigneeEmployeeId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne<Organization>()
                .WithMany()
                .HasForeignKey(item => item.OrganizationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(item => new { item.OrganizationId, item.DueDate });
            entity.HasIndex(item => new { item.OrganizationId, item.ProjectId });
            entity.HasQueryFilter(item => CurrentOrganizationId.HasValue && item.OrganizationId == CurrentOrganizationId.Value);
        });
    }

    public override int SaveChanges() => SaveChanges(acceptAllChangesOnSuccess: true);

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        EnforceTenantBoundaries();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) =>
        SaveChangesAsync(acceptAllChangesOnSuccess: true, cancellationToken: cancellationToken);

    public override Task<int> SaveChangesAsync(
        bool acceptAllChangesOnSuccess,
        CancellationToken cancellationToken = default)
    {
        EnforceTenantBoundaries();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void EnforceTenantBoundaries()
    {
        var organizationId = CurrentOrganizationId;

        foreach (var entry in ChangeTracker.Entries<ITenantScoped>())
        {
            if (entry.State == EntityState.Added)
            {
                // Startup seeding may supply an explicit organization ID without an HTTP claim.
                if (entry.Entity.OrganizationId == Guid.Empty ||
                    (organizationId.HasValue && entry.Entity.OrganizationId != organizationId.Value))
                {
                    throw new UnauthorizedAccessException("The current user cannot create records outside their organization.");
                }
            }
            else if (entry.State is EntityState.Modified or EntityState.Deleted)
            {
                var originalOrganizationId = (Guid)entry.Property(nameof(ITenantScoped.OrganizationId)).OriginalValue!;
                if (organizationId is null ||
                    originalOrganizationId != organizationId.Value ||
                    entry.Entity.OrganizationId != organizationId.Value)
                {
                    throw new UnauthorizedAccessException("The current user cannot modify records outside their organization.");
                }

                if (entry.State == EntityState.Modified)
                {
                    entry.Property(nameof(ITenantScoped.OrganizationId)).IsModified = false;
                }
            }
        }
    }
}
