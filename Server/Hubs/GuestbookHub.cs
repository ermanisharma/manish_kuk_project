using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

namespace Server.Hubs;

public class GuestbookHub : Hub
{
    public async Task JoinGuestbookGroup()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "Guestbook");
    }

    public async Task LeaveGuestbookGroup()
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "Guestbook");
    }

    public override async Task OnConnectedAsync()
    {
        await JoinGuestbookGroup();
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await LeaveGuestbookGroup();
        await base.OnDisconnectedAsync(exception);
    }
}