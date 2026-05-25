namespace PropertyERP.Application.DTOs;

public class PropertyBookedRequest
{
    public Guid PropertyId { get; set; }

    public bool IsBooked { get; set; }
}