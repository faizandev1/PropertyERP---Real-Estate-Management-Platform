namespace PropertyERP.Application.DTOs;

public class PropertySearchResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int TotalRecords { get; set; }

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }

    public List<PropertyResponse> Items { get; set; } = new();
}