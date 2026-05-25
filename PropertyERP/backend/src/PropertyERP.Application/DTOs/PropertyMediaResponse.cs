namespace PropertyERP.Application.DTOs;

public class PropertyMediaResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid? MediaId { get; set; }

    public Guid? PropertyId { get; set; }

    public string MediaType { get; set; } = string.Empty;

    public string FileUrl { get; set; } = string.Empty;

    public int SortOrder { get; set; }

    public bool IsPrimary { get; set; }
}