
var builder = WebApplication.CreateBuilder(args);

// Register application services.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Configure CORS for React frontend.
builder.Services.AddCors(options =>
{
    options.AddPolicy("WorkSphereFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("WorkSphereFrontend");

app.UseAuthorization();

app.MapControllers();

// WorkSphere health endpoint.
app.MapGet("/api/health", () =>
{
    return Results.Ok(new
    {
        status = "healthy",
        application = "WorkSphere API",
        version = "1.0.0",
        timestamp = DateTime.UtcNow
    });
});

app.Run();
