$env:TS = [Math]::Round((Get-Date -UFormat %s))
$env:BASE = "http://localhost:3000"

$contactBody = @{
  name = "Acme Corp $env:TS"
  email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
  phone = "+919424626197"
  # tin = "BE0412345678"
  # salesperson = "k.thayyil@mabeltechnologies.com"
  # address = @{
  #   street = "123 Main St"
  #   city = "Anytown"
  #   state = "Anystate"
  #   zip = "12345"
  #   country = "USA"
  # }
  isCompany = $true
} | ConvertTo-Json -Compress

$leadBody = @{
  name = "Acme Corp $env:TS"
  email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
  phone = "+919424626197"
} | ConvertTo-Json -Compress


$moveBody = @{
  email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
  stage = "Qualifying_Leads_Active_Evaluation"
  # stage = "PotencialCustomer"
} | ConvertTo-Json -Compress

$ticketBody = @{
  subject = "Support request from AiSound AuClair App $env:TS"
  team_id = 1
  phone = "+919424626197"
  description = "I have a problem with login in the system! Loking for help and support from your team!."
} | ConvertTo-Json -Compress

# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Qualified_Leads_Consideration_Stage"
# } | ConvertTo-Json -Compress

# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Potential_Subscriber_Moment_of_Purchase"
# } | ConvertTo-Json -Compress

# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Subscribed_User_Purchase_Stage"
# } | ConvertTo-Json -Compress
# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Trigger_Retention_Stage"
# } | ConvertTo-Json -Compress
# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Trigger_Churn_Stage"
# } | ConvertTo-Json -Compress
# $moveBody = @{
#   email = "acme.$env:TS@example.com" # "neeraj240585@gmail.com" # 
#   stage = "Loyalty_Loop"
# } | ConvertTo-Json -Compress


Invoke-RestMethod -Method Post -Uri "$env:BASE/api/contacts" -ContentType "application/json" -Body $contactBody | ConvertTo-Json -Depth 10
Invoke-RestMethod -Method Post -Uri "$env:BASE/api/leads" -ContentType "application/json" -Body $leadBody | ConvertTo-Json -Depth 10
# Invoke-RestMethod -Method Post -Uri "$env:BASE/api/leads/move" -ContentType "application/json" -Body $moveBody | ConvertTo-Json -Depth 10
# Invoke-RestMethod -Method Post -Uri "$env:BASE/api/tickets" -ContentType "application/json" -Body $ticketBody | ConvertTo-Json -Depth 10
