using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class FileCleanupService : IFileCleanupService
{
    private readonly AppDbContext _dbContext;

    public FileCleanupService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<FileCleanupResponse> CleanupUnusedPropertyFilesAsync(string webRootPath)
    {
        var response = new FileCleanupResponse
        {
            Success = true,
            Message = "File cleanup completed successfully."
        };

        if (string.IsNullOrWhiteSpace(webRootPath))
        {
            response.Success = false;
            response.Message = "Web root path not found.";
            return response;
        }

        var uploadFolder = Path.Combine(webRootPath, "uploads", "properties");

        if (!Directory.Exists(uploadFolder))
        {
            response.Success = true;
            response.Message = "Property upload folder does not exist.";
            return response;
        }

        var physicalFiles = Directory
            .GetFiles(uploadFolder)
            .ToList();

        response.TotalFilesScanned = physicalFiles.Count;

        var usedFileUrls = await _dbContext.PropertyMedia
            .Select(x => x.FileUrl)
            .ToListAsync();

        var usedFileNames = usedFileUrls
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Select(x => x.Split("/uploads/properties/").LastOrDefault())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Select(x => x!)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var filePath in physicalFiles)
        {
            var fileName = Path.GetFileName(filePath);

            if (usedFileNames.Contains(fileName))
            {
                response.SkippedFiles++;
                response.SkippedFileNames.Add(fileName);
                continue;
            }

            try
            {
                File.Delete(filePath);
                response.DeletedFiles++;
                response.DeletedFileNames.Add(fileName);
            }
            catch
            {
                response.SkippedFiles++;
                response.SkippedFileNames.Add(fileName);
            }
        }

        return response;
    }
}