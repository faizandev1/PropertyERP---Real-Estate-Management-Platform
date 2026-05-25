using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _dbContext;

    public HealthController(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<IActionResult> GetHealth()
    {
        var databaseOk = await _dbContext.Database.CanConnectAsync();

        var response = new HealthResponse
        {
            Success = databaseOk,
            Message = databaseOk
                ? "API and database are healthy."
                : "API is running, but database connection failed.",
            ApiStatus = "OK",
            DatabaseStatus = databaseOk ? "OK" : "FAILED",
            ServerTimeUtc = DateTime.UtcNow
        };

        if (!databaseOk)
        {
            return StatusCode(503, response);
        }

        return Ok(response);
    }
}