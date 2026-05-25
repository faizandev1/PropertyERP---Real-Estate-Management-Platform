using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyNotifications()
    {
        var userId = GetUserId();

        var result = await _notificationService.GetMyNotificationsAsync(userId);

        return Ok(result);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = GetUserId();

        var result = await _notificationService.GetUnreadCountAsync(userId);

        return Ok(result);
    }

    [HttpPost("mark-read/{notificationId}")]
    public async Task<IActionResult> MarkRead(Guid notificationId)
    {
        var userId = GetUserId();

        var result = await _notificationService.MarkReadAsync(userId, notificationId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPost("mark-all-read")]
    public async Task<IActionResult> MarkAllRead()
    {
        var userId = GetUserId();

        var result = await _notificationService.MarkAllReadAsync(userId);

        return Ok(result);
    }

    private Guid GetUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(userIdValue!);
    }
}