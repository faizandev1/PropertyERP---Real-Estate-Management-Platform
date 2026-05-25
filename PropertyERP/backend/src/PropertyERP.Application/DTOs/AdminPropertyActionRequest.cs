namespace PropertyERP.Application.DTOs;

public class AdminPropertyActionRequest
{
    public Guid PropertyId { get; set; }

    public string? Note { get; set; }
}