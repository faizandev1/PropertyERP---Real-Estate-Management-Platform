namespace PropertyERP.Application.DTOs;

public class FileCleanupResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int TotalFilesScanned { get; set; }

    public int DeletedFiles { get; set; }

    public int SkippedFiles { get; set; }

    public List<string> DeletedFileNames { get; set; } = new();

    public List<string> SkippedFileNames { get; set; } = new();
}