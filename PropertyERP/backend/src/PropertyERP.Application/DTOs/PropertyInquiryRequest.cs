namespace PropertyERP.Application.DTOs;

public class PropertyInquiryRequest
{
    public Guid PropertyId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string? Message { get; set; }
}