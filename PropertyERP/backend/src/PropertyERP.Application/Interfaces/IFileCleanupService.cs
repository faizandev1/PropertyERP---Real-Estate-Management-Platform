using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IFileCleanupService
{
    Task<FileCleanupResponse> CleanupUnusedPropertyFilesAsync(string webRootPath);
}