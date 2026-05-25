namespace PropertyERP.Application.DTOs;

public class AdminSellerActionRequest
{
    public Guid SellerProfileId { get; set; }

    public string? Note { get; set; }
}