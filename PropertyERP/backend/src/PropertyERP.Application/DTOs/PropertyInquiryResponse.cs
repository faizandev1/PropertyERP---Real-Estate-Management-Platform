namespace PropertyERP.Application.DTOs;

public class PropertyInquiryResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid? InquiryId { get; set; }

    public Guid PropertyId { get; set; }

    public Guid? BuyerUserId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string? InquiryMessage { get; set; }

    public string Status { get; set; } = string.Empty;

    public string PropertyTitle { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}