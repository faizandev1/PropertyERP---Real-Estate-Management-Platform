using System.Net;
using System.Text.Json;
using PropertyERP.Application.DTOs;

namespace PropertyERP.Api.Middlewares;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (UnauthorizedAccessException ex)
        {
            await HandleExceptionAsync(
                context,
                ex,
                HttpStatusCode.Unauthorized,
                "Unauthorized request.",
                "UNAUTHORIZED"
            );
        }
        catch (InvalidOperationException ex)
        {
            await HandleExceptionAsync(
                context,
                ex,
                HttpStatusCode.BadRequest,
                ex.Message,
                "INVALID_OPERATION"
            );
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(
                context,
                ex,
                HttpStatusCode.InternalServerError,
                "An unexpected error occurred. Please try again later.",
                "SERVER_ERROR"
            );
        }
    }

    private async Task HandleExceptionAsync(
        HttpContext context,
        Exception exception,
        HttpStatusCode statusCode,
        string message,
        string errorCode)
    {
        _logger.LogError(
            exception,
            "Unhandled exception occurred. TraceId: {TraceId}",
            context.TraceIdentifier
        );

        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.Clear();
        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/json";

        var response = new ErrorResponse
        {
            Success = false,
            Message = message,
            ErrorCode = errorCode,
            TraceId = context.TraceIdentifier
        };

        var json = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}