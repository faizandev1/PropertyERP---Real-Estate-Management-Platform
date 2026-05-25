namespace PropertyERP.Application.DTOs;

public class PropertyMediaRequest
{
    public Guid PropertyId { get; set; }

    public string MediaType { get; set; } = string.Empty;
    // image, video

    public string FileUrl { get; set; } = string.Empty;

    public int SortOrder { get; set; } = 0;

    public bool IsPrimary { get; set; } = false;
}