import type { CommandData } from './types';
import command0 from './commands/archive/7z';
import command1 from './commands/archive/ar';
import command2 from './commands/archive/bunzip2';
import command3 from './commands/archive/bzip2';
import command4 from './commands/archive/cpio';
import command5 from './commands/archive/gunzip';
import command6 from './commands/archive/gzip';
import command7 from './commands/archive/tar';
import command8 from './commands/archive/unrar';
import command9 from './commands/archive/unxz';
import command10 from './commands/archive/unzip';
import command11 from './commands/archive/xz';
import command12 from './commands/archive/zip';
import command13 from './commands/archive/zstd';
import command14 from './commands/container/docker-compose';
import command15 from './commands/container/docker';
import command16 from './commands/container/helm';
import command17 from './commands/container/kubectl';
import command18 from './commands/database/mongosh';
import command19 from './commands/database/mysql';
import command20 from './commands/database/psql';
import command21 from './commands/database/redis-cli';
import command22 from './commands/database/sqlite3';
import command23 from './commands/filesystem/basename';
import command24 from './commands/filesystem/cd';
import command25 from './commands/filesystem/chgrp';
import command26 from './commands/filesystem/chmod';
import command27 from './commands/filesystem/chown';
import command28 from './commands/filesystem/cp';
import command29 from './commands/filesystem/df';
import command30 from './commands/filesystem/dirname';
import command31 from './commands/filesystem/du';
import command32 from './commands/filesystem/file';
import command33 from './commands/filesystem/find';
import command34 from './commands/filesystem/ln';
import command35 from './commands/filesystem/ls';
import command36 from './commands/filesystem/mkdir';
import command37 from './commands/filesystem/mktemp';
import command38 from './commands/filesystem/mount';
import command39 from './commands/filesystem/mv';
import command40 from './commands/filesystem/pwd';
import command41 from './commands/filesystem/readlink';
import command42 from './commands/filesystem/realpath';
import command43 from './commands/filesystem/rm';
import command44 from './commands/filesystem/rmdir';
import command45 from './commands/filesystem/shred';
import command46 from './commands/filesystem/stat';
import command47 from './commands/filesystem/touch';
import command48 from './commands/filesystem/truncate';
import command49 from './commands/filesystem/umask';
import command50 from './commands/filesystem/umount';
import command51 from './commands/middleware/zkCli.sh';
import command52 from './commands/network/arp';
import command53 from './commands/network/curl';
import command54 from './commands/network/dig';
import command55 from './commands/network/ftp';
import command56 from './commands/network/host';
import command57 from './commands/network/ifconfig';
import command58 from './commands/network/ip';
import command59 from './commands/network/iptables';
import command60 from './commands/network/nc';
import command61 from './commands/network/netstat';
import command62 from './commands/network/nmap';
import command63 from './commands/network/nslookup';
import command64 from './commands/network/pfctl';
import command65 from './commands/network/ping';
import command66 from './commands/network/route';
import command67 from './commands/network/rsync';
import command68 from './commands/network/scp';
import command69 from './commands/network/sftp';
import command70 from './commands/network/ss';
import command71 from './commands/network/ssh';
import command72 from './commands/network/tcpdump';
import command73 from './commands/network/telnet';
import command74 from './commands/network/traceroute';
import command75 from './commands/network/ufw';
import command76 from './commands/network/wget';
import command77 from './commands/network/whois';
import command78 from './commands/other/alias';
import command79 from './commands/other/base64';
import command80 from './commands/other/bc';
import command81 from './commands/other/clear';
import command82 from './commands/other/cmp';
import command83 from './commands/other/echo';
import command84 from './commands/other/eval';
import command85 from './commands/other/export';
import command86 from './commands/other/expr';
import command87 from './commands/other/getopts';
import command88 from './commands/other/jq';
import command89 from './commands/other/md5sum';
import command90 from './commands/other/openssl';
import command91 from './commands/other/printf';
import command92 from './commands/other/read';
import command93 from './commands/other/seq';
import command94 from './commands/other/sha256sum';
import command95 from './commands/other/sleep';
import command96 from './commands/other/source';
import command97 from './commands/other/ssh-keygen';
import command98 from './commands/other/test';
import command99 from './commands/other/tput';
import command100 from './commands/other/trap';
import command101 from './commands/other/uuidgen';
import command102 from './commands/other/watch';
import command103 from './commands/other/xargs';
import command104 from './commands/other/yes';
import command105 from './commands/package-management/apk';
import command106 from './commands/package-management/apt-get';
import command107 from './commands/package-management/apt';
import command108 from './commands/package-management/brew';
import command109 from './commands/package-management/dnf';
import command110 from './commands/package-management/dpkg';
import command111 from './commands/package-management/flatpak';
import command112 from './commands/package-management/pacman';
import command113 from './commands/package-management/port';
import command114 from './commands/package-management/rpm';
import command115 from './commands/package-management/snap';
import command116 from './commands/package-management/yum';
import command117 from './commands/package-management/zypper';
import command118 from './commands/package-runtime/cargo';
import command119 from './commands/package-runtime/go';
import command120 from './commands/package-runtime/node';
import command121 from './commands/package-runtime/npm';
import command122 from './commands/package-runtime/pip';
import command123 from './commands/package-runtime/pnpm';
import command124 from './commands/package-runtime/python3';
import command125 from './commands/package-runtime/yarn';
import command126 from './commands/process/at';
import command127 from './commands/process/bg';
import command128 from './commands/process/crontab';
import command129 from './commands/process/disown';
import command130 from './commands/process/fg';
import command131 from './commands/process/fuser';
import command132 from './commands/process/htop';
import command133 from './commands/process/jobs';
import command134 from './commands/process/kill';
import command135 from './commands/process/killall';
import command136 from './commands/process/launchctl';
import command137 from './commands/process/lsof';
import command138 from './commands/process/nice';
import command139 from './commands/process/nohup';
import command140 from './commands/process/pgrep';
import command141 from './commands/process/pkill';
import command142 from './commands/process/ps';
import command143 from './commands/process/pstree';
import command144 from './commands/process/renice';
import command145 from './commands/process/screen';
import command146 from './commands/process/service';
import command147 from './commands/process/strace';
import command148 from './commands/process/systemctl';
import command149 from './commands/process/timeout';
import command150 from './commands/process/tmux';
import command151 from './commands/process/top';
import command152 from './commands/process/wait';
import command153 from './commands/system-info/arch';
import command154 from './commands/system-info/cal';
import command155 from './commands/system-info/chattr';
import command156 from './commands/system-info/date';
import command157 from './commands/system-info/dmesg';
import command158 from './commands/system-info/env';
import command159 from './commands/system-info/free';
import command160 from './commands/system-info/history';
import command161 from './commands/system-info/hostname';
import command162 from './commands/system-info/id';
import command163 from './commands/system-info/last';
import command164 from './commands/system-info/locale';
import command165 from './commands/system-info/lsb_release';
import command166 from './commands/system-info/lsblk';
import command167 from './commands/system-info/lscpu';
import command168 from './commands/system-info/lspci';
import command169 from './commands/system-info/lsusb';
import command170 from './commands/system-info/man';
import command171 from './commands/system-info/nproc';
import command172 from './commands/system-info/printenv';
import command173 from './commands/system-info/sw_vers';
import command174 from './commands/system-info/sysctl';
import command175 from './commands/system-info/system_profiler';
import command176 from './commands/system-info/timedatectl';
import command177 from './commands/system-info/uname';
import command178 from './commands/system-info/uptime';
import command179 from './commands/system-info/vm_stat';
import command180 from './commands/system-info/w';
import command181 from './commands/system-info/which';
import command182 from './commands/system-info/who';
import command183 from './commands/system-info/whoami';
import command184 from './commands/text-processing/awk';
import command185 from './commands/text-processing/cat';
import command186 from './commands/text-processing/column';
import command187 from './commands/text-processing/comm';
import command188 from './commands/text-processing/csplit';
import command189 from './commands/text-processing/cut';
import command190 from './commands/text-processing/diff';
import command191 from './commands/text-processing/dos2unix';
import command192 from './commands/text-processing/expand';
import command193 from './commands/text-processing/fmt';
import command194 from './commands/text-processing/fold';
import command195 from './commands/text-processing/grep';
import command196 from './commands/text-processing/head';
import command197 from './commands/text-processing/iconv';
import command198 from './commands/text-processing/join';
import command199 from './commands/text-processing/less';
import command200 from './commands/text-processing/nl';
import command201 from './commands/text-processing/od';
import command202 from './commands/text-processing/paste';
import command203 from './commands/text-processing/patch';
import command204 from './commands/text-processing/rev';
import command205 from './commands/text-processing/sed';
import command206 from './commands/text-processing/shuf';
import command207 from './commands/text-processing/sort';
import command208 from './commands/text-processing/split';
import command209 from './commands/text-processing/tac';
import command210 from './commands/text-processing/tail';
import command211 from './commands/text-processing/tee';
import command212 from './commands/text-processing/tr';
import command213 from './commands/text-processing/uniq';
import command214 from './commands/text-processing/wc';
import command215 from './commands/text-processing/xxd';
import command216 from './commands/version-control/gh';
import command217 from './commands/version-control/git';

export const allCommands: CommandData[] = [
  command0,
  command1,
  command2,
  command3,
  command4,
  command5,
  command6,
  command7,
  command8,
  command9,
  command10,
  command11,
  command12,
  command13,
  command14,
  command15,
  command16,
  command17,
  command18,
  command19,
  command20,
  command21,
  command22,
  command23,
  command24,
  command25,
  command26,
  command27,
  command28,
  command29,
  command30,
  command31,
  command32,
  command33,
  command34,
  command35,
  command36,
  command37,
  command38,
  command39,
  command40,
  command41,
  command42,
  command43,
  command44,
  command45,
  command46,
  command47,
  command48,
  command49,
  command50,
  command51,
  command52,
  command53,
  command54,
  command55,
  command56,
  command57,
  command58,
  command59,
  command60,
  command61,
  command62,
  command63,
  command64,
  command65,
  command66,
  command67,
  command68,
  command69,
  command70,
  command71,
  command72,
  command73,
  command74,
  command75,
  command76,
  command77,
  command78,
  command79,
  command80,
  command81,
  command82,
  command83,
  command84,
  command85,
  command86,
  command87,
  command88,
  command89,
  command90,
  command91,
  command92,
  command93,
  command94,
  command95,
  command96,
  command97,
  command98,
  command99,
  command100,
  command101,
  command102,
  command103,
  command104,
  command105,
  command106,
  command107,
  command108,
  command109,
  command110,
  command111,
  command112,
  command113,
  command114,
  command115,
  command116,
  command117,
  command118,
  command119,
  command120,
  command121,
  command122,
  command123,
  command124,
  command125,
  command126,
  command127,
  command128,
  command129,
  command130,
  command131,
  command132,
  command133,
  command134,
  command135,
  command136,
  command137,
  command138,
  command139,
  command140,
  command141,
  command142,
  command143,
  command144,
  command145,
  command146,
  command147,
  command148,
  command149,
  command150,
  command151,
  command152,
  command153,
  command154,
  command155,
  command156,
  command157,
  command158,
  command159,
  command160,
  command161,
  command162,
  command163,
  command164,
  command165,
  command166,
  command167,
  command168,
  command169,
  command170,
  command171,
  command172,
  command173,
  command174,
  command175,
  command176,
  command177,
  command178,
  command179,
  command180,
  command181,
  command182,
  command183,
  command184,
  command185,
  command186,
  command187,
  command188,
  command189,
  command190,
  command191,
  command192,
  command193,
  command194,
  command195,
  command196,
  command197,
  command198,
  command199,
  command200,
  command201,
  command202,
  command203,
  command204,
  command205,
  command206,
  command207,
  command208,
  command209,
  command210,
  command211,
  command212,
  command213,
  command214,
  command215,
  command216,
  command217
];

const categories: Record<string, string> = {
  "filesystem": "文件系统",
  "text-processing": "文本处理",
  "network": "网络工具",
  "system-info": "系统信息",
  "package-management": "包管理",
  "archive": "压缩归档",
  "process": "进程管理",
  "other": "其他工具",
  "version-control": "版本控制",
  "container": "容器编排",
  "package-runtime": "包管理与运行时",
  "database": "数据库客户端",
  "middleware": "中间件"
};

export const bashGroups = Object.entries(categories).map(([categoryEn, category]) => ({
  categoryEn, category, commands: allCommands.filter(command => command.category === categoryEn).sort((a, b) => a.name.localeCompare(b.name)),
})).filter(group => group.commands.length > 0);

export function filterCommandGroups(input: string) {
  const needle = input.trim().split(/\s+/)[0].toLowerCase();
  if (!needle) return bashGroups;
  return bashGroups.map(group => ({
    ...group,
    commands: group.commands.filter(command =>
      command.name.toLowerCase().includes(needle) || command.desc.toLowerCase().includes(needle)
    ),
  })).filter(group => group.commands.length > 0);
}
